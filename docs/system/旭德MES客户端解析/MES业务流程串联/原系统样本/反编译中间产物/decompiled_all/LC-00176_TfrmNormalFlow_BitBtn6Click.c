
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn6Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  int iVar3;
  int iVar4;
  undefined2 extraout_var;
  undefined4 unaff_EBX;
  int iVar5;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  bool bVar6;
  undefined1 uVar7;
  undefined1 uVar8;
  undefined4 uVar9;
  undefined4 uStack_30;
  int *piStack_2c;
  undefined *puStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  int iStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_20 = &stack0xfffffffc;
  iStack_10 = 5;
  do {
    uStack_8 = 0;
    iStack_10 = iStack_10 + -1;
  } while (iStack_10 != 0);
  puStack_24 = &UNK_006a15b8;
  puStack_28 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_28;
  piStack_2c = &iStack_10;
  uStack_30 = 0;
  cVar2 = FUN_0084c7c0(*(undefined4 *)PTR_DAT_00a7e1fc,&uStack_8,&uStack_c);
  bVar6 = cVar2 == '\0';
  if (!bVar6) {
    FUN_00404c90(iStack_10,&UNK_006a15d0);
    uVar7 = false;
    if (bVar6) {
      uVar9 = 0;
      FUN_004095b4(uStack_c,&stack0xffffffe8);
      FUN_00404c0c(&stack0xffffffec,3);
      iVar3 = FUN_0044ab1c(unaff_EBX,3,CONCAT22(extraout_var,_UNK_006a1600),uVar9);
      uVar7 = iVar3 == 6;
      if (!(bool)uVar7) goto code_r0x006a159d;
    }
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x39c),uStack_c);
    FUN_004048e8(param_1 + 0x48c,uStack_8);
    FUN_004048e8(param_1 + 0x494,iStack_10);
    FUN_00404c90(*(undefined4 *)(param_1 + 0x48c),*(undefined4 *)(param_1 + 0x488));
    if ((bool)uVar7) {
      iVar3 = *(int *)(param_1 + 0x498) + 0x10;
      uVar8 = iVar3 == 0;
      FUN_0051c9b8(*(int *)(param_1 + 0x324),iVar3,
                   *(undefined4 *)(*(int *)(param_1 + 0x324) + 0x22c),&puStack_20);
      FUN_004095b4(puStack_20,&stack0xffffffe4);
      FUN_00404c90(unaff_EDI,&UNK_006a160c);
      uVar7 = 0;
      if ((bool)uVar8) {
        iVar3 = *(int *)(param_1 + 0x498) + 0x1a;
        uVar7 = iVar3 == 0;
        FUN_0051a49c(*(undefined4 *)(param_1 + 0x324),iVar3,0x46);
      }
    }
    else {
      FUN_0051a49c(*(undefined4 *)(param_1 + 0x324),*(int *)(param_1 + 0x498) + 0x1a,0xffffffff);
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x31c),0);
      FUN_00404894(param_1 + 0x478);
      FUN_00404894(param_1 + 0x480);
      uVar7 = 1;
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x35c));
    }
    FUN_0069778c(param_1,iStack_10);
    FUN_00404c90(*(undefined4 *)(param_1 + 0x488),*(undefined4 *)(param_1 + 0x48c));
    if (((bool)uVar7) && (iVar3 = *(int *)(*(int *)(param_1 + 0x324) + 0x24c) + -1, 0 < iVar3)) {
      iVar5 = 1;
      do {
        FUN_0051ca38(*(undefined4 *)(param_1 + 0x324),*(int *)(param_1 + 0x498) + 0x1d,iVar5,0);
        FUN_0051ca38(*(undefined4 *)(param_1 + 0x324),*(int *)(param_1 + 0x498) + 0x1e,iVar5,0);
        iVar5 = iVar5 + 1;
        iVar3 = iVar3 + -1;
      } while (iVar3 != 0);
    }
    iVar3 = *(int *)(*(int *)(param_1 + 0x324) + 0x24c) + -1;
    if (0 < iVar3) {
      iVar5 = 1;
      do {
        FUN_0051c9b8(*(undefined4 *)(param_1 + 0x324),2,iVar5,&puStack_28);
        FUN_004095b4(puStack_28,&puStack_24);
        iVar4 = FUN_00404b4c(puStack_24);
        uVar7 = iVar4 == 0;
        if (!(bool)uVar7) {
          FUN_00404c90(iStack_10,&UNK_006a15d0);
          if ((bool)uVar7) {
            FUN_0051ca38(*(undefined4 *)(param_1 + 0x324),3,iVar5,&UNK_006a1618);
          }
          else {
            FUN_0051c9b8(*(undefined4 *)(param_1 + 0x324),3,iVar5,&uStack_30);
            FUN_004095b4(uStack_30,&piStack_2c);
            FUN_00404c90(piStack_2c,&UNK_006a1628);
            if (!(bool)uVar7) {
              FUN_0051ca38(*(undefined4 *)(param_1 + 0x324),3,iVar5,&UNK_006a1638);
            }
          }
        }
        iVar5 = iVar5 + 1;
        iVar3 = iVar3 + -1;
      } while (iVar3 != 0);
    }
  }
code_r0x006a159d:
  puVar1 = puStack_28;
  *in_FS_OFFSET = uStack_30;
  puStack_28 = &UNK_006a15bf;
  piStack_2c = (int *)&UNK_006a15b7;
  FUN_004048b8(&uStack_30,0xb,puVar1);
  return;
}

