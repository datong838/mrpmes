
void BitBtn1Click(int param_1)

{
  char cVar1;
  HWND pHVar2;
  int *piVar3;
  int iVar4;
  undefined4 unaff_ESI;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  LPCSTR lpCaption;
  undefined1 *puVar5;
  UINT uType;
  undefined4 uStack_40;
  undefined *puStack_3c;
  undefined1 *puVar6;
  LPCSTR lpText;
  LPCSTR pCVar7;
  undefined1 *uType_00;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  int iStack_10;
  undefined4 uStack_c;
  int iStack_8;
  
  puStack_20 = &stack0xfffffffc;
  puVar6 = &stack0xfffffffc;
  iStack_10 = 6;
  do {
    iStack_10 = iStack_10 + -1;
  } while (iStack_10 != 0);
  puStack_24 = &UNK_0094bcf6;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  iStack_8 = param_1;
  if (*(char *)(param_1 + 0x3b8) == '\0') {
    uType_00 = (undefined1 *)0x30;
    pCVar7 = &UNK_0094bd04;
    lpText = &UNK_0094bd10;
    puStack_20 = &stack0xfffffffc;
    pHVar2 = (HWND)FUN_00458330(param_1);
    puStack_3c = &UNK_0094bb2a;
    MessageBoxA(pHVar2,lpText,pCVar7,(UINT)uType_00);
  }
  else {
    FUN_00404894(&iStack_10);
    uType_00 = &stack0xffffffec;
    lpText = (LPCSTR)0x0;
    iVar4 = iStack_10;
    cVar1 = FUN_007c8020(*(undefined4 *)PTR_DAT_00a7d6e4,iStack_8 + 0x3cc,&uStack_c);
    if (cVar1 != '\0') {
      piVar3 = (int *)FUN_004ee5e0(PTR_PTR_004ed128,1,0);
      puStack_3c = &UNK_0094bc68;
      uStack_40 = *in_FS_OFFSET;
      *in_FS_OFFSET = &uStack_40;
      FUN_004096bc(*(undefined4 *)(iStack_8 + 0x3cc),&stack0xffffffe4);
      FUN_00404b98(&stack0xffffffe8,"select sbPosition from pubsbxx where sbdm=",unaff_EDI);
      puVar5 = &stack0xffffffd4;
      FUN_00405134(&stack0xffffffd0,unaff_ESI);
      FUN_0093da20(*(undefined4 *)PTR_DAT_00a7df00,iVar4,1,puVar5);
      FUN_004efe48(piVar3,&stack0xffffffd4);
      iVar4 = (**(code **)(*piVar3 + 0x14c))();
      if (iVar4 == 0) {
        uType = 0x30;
        lpCaption = &UNK_0094bd6c;
        pCVar7 = &UNK_0094bd74;
        pHVar2 = (HWND)FUN_00458330(iStack_8);
        MessageBoxA(pHVar2,pCVar7,lpCaption,uType);
        FUN_00404894(iStack_8 + 0x3cc);
        *in_FS_OFFSET = uStack_40;
      }
      else {
        piVar3 = (int *)FUN_004bff80(piVar3,"sbPosition");
        (**(code **)(*piVar3 + 0x60))(piVar3,&stack0xffffffc8);
        FUN_004095b4(puVar6,&stack0xffffffcc);
        FUN_00451ab8(*(undefined4 *)(iStack_8 + 0x324),lpText);
        func_0x00949af0(iStack_8,*(undefined4 *)(iStack_8 + 0x3cc));
        (**(code **)(**(int **)(iStack_8 + 0x338) + 0xc0))();
        *in_FS_OFFSET = uStack_40;
        FUN_00451ab8(*(undefined4 *)(iStack_8 + 0x32c),uStack_c,puVar6);
      }
    }
  }
  *in_FS_OFFSET = lpText;
  FUN_004048b8(&stack0xffffffc8,2,uType_00);
  FUN_00404fb0(&stack0xffffffd0);
  FUN_00405b6c(&stack0xffffffd4);
  FUN_004048b8(&stack0xffffffe4,2);
  FUN_004048b8(&iStack_10,2);
  return;
}

