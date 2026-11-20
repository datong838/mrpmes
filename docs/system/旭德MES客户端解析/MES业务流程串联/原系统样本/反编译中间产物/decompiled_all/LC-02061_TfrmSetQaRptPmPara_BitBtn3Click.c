
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn3Click(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  HWND hWnd;
  int *piVar3;
  int iVar4;
  undefined4 unaff_EBX;
  undefined4 *in_FS_OFFSET;
  undefined4 uStackY_54;
  undefined *puStackY_50;
  undefined4 uStackY_4c;
  undefined4 uStackY_48;
  undefined4 uStackY_44;
  undefined4 uStackY_40;
  undefined *puStackY_3c;
  undefined4 *puStackY_38;
  undefined *puStackY_34;
  undefined *puVar5;
  LPCSTR lpText;
  undefined *puVar6;
  LPCSTR lpCaption;
  undefined *puVar7;
  UINT uType;
  undefined *puStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_c;
  undefined4 *puStack_8;
  
  puStack_18 = &stack0xfffffffc;
  iVar4 = 10;
  do {
    puStack_8 = (undefined4 *)0x0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  puStack_1c = &UNK_0067d49d;
  puStack_20 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_20;
  FUN_004095b4(*(undefined4 *)(param_1 + 0x354),&stack0xfffffff0);
  iVar4 = FUN_00404b4c(unaff_EBX);
  if (iVar4 == 0) {
    (**(code **)(**(int **)(param_1 + 0x310) + 0xc0))();
    uType = 0x30;
    lpCaption = &UNK_0067d4ac;
    lpText = &UNK_0067d4b4;
    hWnd = (HWND)FUN_00458330(param_1);
    puStackY_34 = &UNK_0067d24a;
    MessageBoxA(hWnd,lpText,lpCaption,uType);
  }
  else {
    FUN_00406260(&puStack_8,_UNK_0067d1bc,1);
    iVar4 = 0;
    do {
      FUN_00404894(puStack_8 + iVar4 * 0x1c);
      iVar4 = iVar4 + 1;
    } while (iVar4 != 0x1e);
    FUN_00451a88(*(undefined4 *)(param_1 + 0x348),&puStack_18);
    FUN_004095b4(puStack_18,&stack0xffffffec);
    puStackY_34 = (undefined *)0x0;
    puStackY_38 = puStack_8;
    puStackY_3c = &UNK_0067d2b1;
    puStackY_3c = (undefined *)FUN_004060ac(puStack_8);
    uStackY_40 = 0;
    uStackY_44 = 0;
    uStackY_48 = 0;
    uStackY_4c = 0;
    puStackY_50 = &UNK_0067d2ce;
    cVar2 = func_0x005a0ab0(*puRam00a7dc90,0,*(undefined4 *)(param_1 + 0x354));
    if (cVar2 != '\0') {
      FUN_004095b4(*puStack_8,&puStack_20);
      puVar7 = &UNK_0067d4d0;
      puVar6 = puStack_20;
      FUN_00409b0c(puStack_8[1],&stack0xffffffdc);
      puVar5 = &UNK_0067d309;
      FUN_00404c0c(&puStack_1c,3);
      puStack_20 = &UNK_0067d317;
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x304),puStack_1c);
      puStack_20 = &UNK_0067d325;
      uStack_c = FUN_004ee5e0(PTR_PTR_004ed128,1,0);
      puStack_20 = (undefined *)puStack_8[1];
      cVar2 = FUN_00933fd0(*(undefined4 *)PTR_DAT_00a7df00,&uStack_c,*puStack_8);
      if (cVar2 != '\0') {
        piVar3 = (int *)FUN_004bff80(uStack_c,&UNK_0067d4dc);
        (**(code **)(*piVar3 + 0x60))(piVar3,&stack0xffffffd4);
        FUN_004095b4(puVar6,&stack0xffffffd8);
        FUN_00451ab8(*(undefined4 *)(param_1 + 0x318),puVar7);
        piVar3 = (int *)FUN_004bff80(uStack_c,&UNK_0067d4ec);
        (**(code **)(*piVar3 + 0x60))(piVar3,&puStackY_34);
        FUN_004095b4(puStackY_34,&stack0xffffffd0);
        FUN_00451ab8(*(undefined4 *)(param_1 + 0x348),puVar5);
        piVar3 = (int *)FUN_004bff80(uStack_c,&UNK_0067d4fc);
        (**(code **)(*piVar3 + 0x60))(piVar3,&puStackY_3c);
        FUN_004095b4(puStackY_3c,&puStackY_38);
        FUN_00451ab8(*(undefined4 *)(param_1 + 0x338),puStackY_38);
        piVar3 = (int *)FUN_004bff80(uStack_c,"iColor");
        (**(code **)(*piVar3 + 0x60))(piVar3,&uStackY_44);
        FUN_004095b4(uStackY_44,&uStackY_40);
        FUN_00451ab8(*(undefined4 *)(param_1 + 0x33c),uStackY_40);
        piVar3 = (int *)FUN_004bff80(uStack_c,"iLength");
        (**(code **)(*piVar3 + 0x60))(piVar3,&uStackY_4c);
        FUN_004095b4(uStackY_4c,&uStackY_48);
        FUN_00451ab8(*(undefined4 *)(param_1 + 0x340),uStackY_48);
        piVar3 = (int *)FUN_004bff80(uStack_c,"heatTreat");
        (**(code **)(*piVar3 + 0x60))(piVar3,&uStackY_54);
        FUN_004095b4(uStackY_54,&puStackY_50);
        FUN_00451ab8(*(undefined4 *)(param_1 + 0x344),puStackY_50);
      }
    }
  }
  puVar1 = puStack_18;
  *in_FS_OFFSET = puStack_20;
  puStack_18 = &UNK_0067d4a4;
  puStack_1c = &UNK_0067d479;
  FUN_004048b8(&uStackY_54,0xf,puVar1);
  puStack_1c = &UNK_0067d481;
  FUN_00404894(&puStack_18);
  puStack_1c = &UNK_0067d48e;
  FUN_004048b8(&stack0xffffffec,2);
  puStack_1c = &UNK_0067d49c;
  FUN_00406380(&puStack_8,_UNK_0067d1bc);
  return;
}

