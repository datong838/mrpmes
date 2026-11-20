
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void choosePmnoBtnClick(int param_1)

{
  undefined4 uVar1;
  char cVar2;
  HWND pHVar3;
  int iVar4;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  int in_stack_ffffffc8;
  undefined4 in_stack_ffffffcc;
  LPCSTR pCVar5;
  undefined *puVar6;
  LPCSTR pCVar7;
  undefined1 *puVar8;
  UINT UVar9;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined1 auStack_c [4];
  undefined4 uStack_8;
  
  puStack_20 = &stack0xfffffffc;
  iVar4 = 6;
  do {
    uStack_8 = 0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  puStack_24 = &UNK_0081a9db;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  puVar6 = &UNK_0081a85b;
  FUN_0051c9b8(*(int *)(param_1 + 0x3cc),0x3e,*(undefined4 *)(*(int *)(param_1 + 0x3cc) + 0x22c));
  iVar4 = FUN_00404b4c(uStack_28);
  if (0 < iVar4) {
    puVar8 = &stack0xffffffd4;
    puVar6 = &UNK_0081a883;
    FUN_0051c9b8(*(int *)(param_1 + 0x3cc),0x3e,*(undefined4 *)(*(int *)(param_1 + 0x3cc) + 0x22c));
    FUN_0040b8c0(puVar8);
    if (in_ST0 != (float10)_UNK_0081a9ec) {
      UVar9 = 0x30;
      pCVar7 = &UNK_0081a9f0;
      pCVar5 = &UNK_0081a9f8;
      pHVar3 = (HWND)FUN_00458330(param_1);
      MessageBoxA(pHVar3,pCVar5,pCVar7,UVar9);
      goto code_r0x0081a9b3;
    }
  }
  FUN_004095b4(*(undefined4 *)(param_1 + 0x4dc),&stack0xffffffd0);
  if (puVar6 == (undefined *)0x0) {
    (**(code **)(**(int **)(param_1 + 0x374) + 0xc0))();
    UVar9 = 0x30;
    pCVar7 = &UNK_0081a9f0;
    pCVar5 = &UNK_0081aa28;
    pHVar3 = (HWND)FUN_00458330(param_1);
    MessageBoxA(pHVar3,pCVar5,pCVar7,UVar9);
  }
  else {
    uVar1 = *(undefined4 *)(*(int *)(param_1 + 0x3cc) + 0x22c);
    FUN_0051c9b8(*(int *)(param_1 + 0x3cc),7,uVar1);
    FUN_004095b4(in_stack_ffffffcc,&uStack_8);
    FUN_004095b4(uStack_8,&stack0xffffffc8);
    if (in_stack_ffffffc8 == 0) {
      FUN_0051a428(*(undefined4 *)(param_1 + 0x3cc),1);
      (**(code **)(**(int **)(param_1 + 0x3cc) + 0xc0))();
      UVar9 = 0x30;
      pCVar7 = &UNK_0081a9f0;
      pCVar5 = &UNK_0081aa48;
      pHVar3 = (HWND)FUN_00458330(param_1);
      MessageBoxA(pHVar3,pCVar5,pCVar7,UVar9);
    }
    else {
      FUN_004095b4(*(undefined4 *)(param_1 + 0x4dc),auStack_c);
      cVar2 = func_0x005f6178(*puRam00a7e300,uStack_8,&stack0xffffffe4,1,0,&stack0xffffffe8);
      if (cVar2 != '\0') {
        func_0x0081aa64(param_1,uVar1,uStack_8);
      }
    }
  }
code_r0x0081a9b3:
  puVar8 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &UNK_0081a9e2;
  puStack_24 = &UNK_0081a9cd;
  FUN_004048b8(&stack0xffffffc8,5,puVar8);
  puStack_24 = &UNK_0081a9da;
  FUN_004048b8(&stack0xffffffe4,6);
  return;
}

